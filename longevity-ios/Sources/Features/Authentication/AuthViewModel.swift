import Foundation

@MainActor
final class AuthViewModel: ObservableObject {
    @Published var isLoading = false
    @Published var errorMessage: String?

    private let apiClient: APIClient
    private let sessionManager: SessionManager

    init(apiClient: APIClient, sessionManager: SessionManager) {
        self.apiClient = apiClient
        self.sessionManager = sessionManager
    }

    struct Credentials: Encodable {
        let email: String
        let password: String
    }

    struct AuthResponseEnvelope: Decodable {
        let success: Bool
        let data: AuthResponse
    }

    struct AuthResponse: Decodable {
        let tokens: AuthTokens
        let user: UserResponse

        struct UserResponse: Decodable {
            let id: String
            let email: String
        }
    }

    func login(email: String, password: String) async {
        await authenticate(endpoint: .login, credentials: Credentials(email: email, password: password))
    }

    func register(email: String, password: String) async {
        await authenticate(endpoint: .register, credentials: Credentials(email: email, password: password))
    }

    private func authenticate(endpoint: APIEndpoint, credentials: Credentials) async {
        isLoading = true
        errorMessage = nil
        defer { isLoading = false }
        do {
            let envelope: AuthResponseEnvelope = try await apiClient.send(endpoint, method: .post, body: credentials, requiresAuth: false)
            sessionManager.update(tokens: envelope.data.tokens)
        } catch {
            print("Auth error: \(error)")
            errorMessage = error.localizedDescription.isEmpty ? "Authentication failed. Please try again." : error.localizedDescription
        }
    }
}

