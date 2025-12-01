import Combine
import Foundation

@MainActor
final class SessionManager: ObservableObject {
    @Published private(set) var tokens: AuthTokens?
    @Published private(set) var isAuthorized: Bool = false

    private let keychain: KeychainStorage
    private let tokenKey = "longevity.tokens"
    private let decoder = JSONDecoder()
    private let encoder = JSONEncoder()

    init(keychain: KeychainStorage = KeychainStorage()) {
        self.keychain = keychain
        if let stored = keychain.value(for: tokenKey),
           let data = stored.data(using: .utf8),
           let decoded = try? decoder.decode(AuthTokens.self, from: data) {
            tokens = decoded
            isAuthorized = true
        }
    }

    func update(tokens newTokens: AuthTokens) {
        guard let data = try? encoder.encode(newTokens),
              let string = String(data: data, encoding: .utf8) else { return }
        keychain.save(string, key: tokenKey)
        tokens = newTokens
        isAuthorized = true
    }

    func clear() {
        keychain.remove(tokenKey)
        tokens = nil
        isAuthorized = false
    }
}

