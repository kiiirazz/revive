import Alamofire
import Foundation

enum APIError: Error {
    case invalidURL
    case unauthorized
    case decodingFailed
    case server(String)
}

extension APIError: LocalizedError {
    var errorDescription: String? {
        switch self {
        case .invalidURL:
            return "Invalid server URL."
        case .unauthorized:
            return "Unauthorized request."
        case .decodingFailed:
            return "Unable to decode server response."
        case .server(let message):
            return message
        }
    }
}

final class APIClient {
    private let baseURL: URL
    private let sessionManager: SessionManager
    private let decoder = JSONDecoder()
    private let encoder = JSONEncoder()
    private let urlSession: URLSession

    init(baseURL: URL, sessionManager: SessionManager, urlSession: URLSession = .shared) {
        self.baseURL = baseURL
        self.sessionManager = sessionManager
        self.urlSession = urlSession
        decoder.dateDecodingStrategy = .iso8601
        encoder.dateEncodingStrategy = .iso8601
    }

    func send<Response: Decodable, Body: Encodable>(
        _ endpoint: APIEndpoint,
        method: HTTPMethod = .get,
        body: Body? = Optional<Data>.none,
        requiresAuth: Bool = true
    ) async throws -> Response {
        guard let url = URL(string: endpoint.path, relativeTo: baseURL) else {
            throw APIError.invalidURL
        }

        var request = URLRequest(url: url)
        request.httpMethod = method.rawValue
        request.addValue("application/json", forHTTPHeaderField: "Content-Type")

        let token = await MainActor.run { sessionManager.tokens?.accessToken }
        if requiresAuth, let token {
            request.addValue("Bearer \(token)", forHTTPHeaderField: "Authorization")
        }

        if let body = body {
            request.httpBody = try encoder.encode(body)
        }

        let (data, response) = try await urlSession.data(for: request)
        guard let httpResponse = response as? HTTPURLResponse else {
            throw APIError.server("No response")
        }

        if httpResponse.statusCode == 401, requiresAuth {
            do {
                try await refreshToken()
                return try await send(endpoint, method: method, body: body, requiresAuth: requiresAuth)
            } catch {
                await MainActor.run { sessionManager.clear() }
                throw APIError.unauthorized
            }
        }

        guard (200 ... 299).contains(httpResponse.statusCode) else {
            let message = decodeErrorMessage(from: data) ?? String(data: data, encoding: .utf8) ?? "Server error"
            throw APIError.server(message)
        }

        guard !Data().elementsEqual(data) else {
            throw APIError.decodingFailed
        }

        return try decoder.decode(Response.self, from: data)
    }

    func uploadReport(
        data: Data,
        filename: String,
        metadata: [String: String]
    ) async throws -> LabReport {
        guard let url = URL(string: APIEndpoint.labReportUpload.path, relativeTo: baseURL) else {
            throw APIError.invalidURL
        }

        var request = URLRequest(url: url)
        request.httpMethod = HTTPMethod.post.rawValue
        let token = await MainActor.run { sessionManager.tokens?.accessToken }
        if let token {
            request.addValue("Bearer \(token)", forHTTPHeaderField: "Authorization")
        }

        let boundary = UUID().uuidString
        request.setValue("multipart/form-data; boundary=\(boundary)", forHTTPHeaderField: "Content-Type")
        let body = NSMutableData()

        for (key, value) in metadata {
            body.append("--\(boundary)\r\n".data(using: .utf8)!)
            body.append("Content-Disposition: form-data; name=\"\(key)\"\r\n\r\n".data(using: .utf8)!)
            body.append("\(value)\r\n".data(using: .utf8)!)
        }

        body.append("--\(boundary)\r\n".data(using: .utf8)!)
        body.append("Content-Disposition: form-data; name=\"file\"; filename=\"\(filename)\"\r\n".data(using: .utf8)!)
        body.append("Content-Type: application/pdf\r\n\r\n".data(using: .utf8)!)
        body.append(data)
        body.append("\r\n".data(using: .utf8)!)
        body.append("--\(boundary)--\r\n".data(using: .utf8)!)

        request.httpBody = body as Data

        let (responseData, response) = try await urlSession.data(for: request)
        guard let httpResponse = response as? HTTPURLResponse else {
            throw APIError.server("No response")
        }

        guard (200 ... 299).contains(httpResponse.statusCode) else {
            let message = decodeErrorMessage(from: responseData) ?? String(data: responseData, encoding: .utf8) ?? "Upload failed"
            throw APIError.server(message)
        }

        return try decoder.decode(LabReport.self, from: responseData)
    }

    private func refreshToken() async throws {
        let refreshToken = await MainActor.run { sessionManager.tokens?.refreshToken }
        guard let refreshToken else {
            throw APIError.unauthorized
        }

        struct RefreshPayload: Encodable {
            let refreshToken: String
        }

        struct RefreshResponse: Decodable {
            let tokens: AuthTokens
        }

        let response: RefreshResponse = try await send(
            .refresh,
            method: .post,
            body: RefreshPayload(refreshToken: refreshToken),
            requiresAuth: false
        )
        await MainActor.run {
            sessionManager.update(tokens: response.tokens)
        }
    }

    private func decodeErrorMessage(from data: Data) -> String? {
        struct ErrorResponse: Decodable {
            let message: String?
        }
        return try? decoder.decode(ErrorResponse.self, from: data).message
    }
}

