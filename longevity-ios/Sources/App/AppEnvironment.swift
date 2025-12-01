import Foundation

@MainActor
final class AppEnvironment: ObservableObject {
    let sessionManager = SessionManager()
    let cache = LocalCache()
    lazy var apiClient: APIClient = {
        let override = UserDefaults.standard.string(forKey: "API_BASE_URL_OVERRIDE")
        let baseURLString = override ?? Bundle.main.object(forInfoDictionaryKey: "API_BASE_URL") as? String ?? "http://127.0.0.1:4000/api/v1"
        guard let url = URL(string: baseURLString) else {
            fatalError("Invalid API_BASE_URL: \(baseURLString)")
        }
        return APIClient(baseURL: url, sessionManager: sessionManager)
    }()
}

