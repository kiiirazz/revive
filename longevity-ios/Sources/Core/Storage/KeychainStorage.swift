import Foundation
import KeychainAccess

final class KeychainStorage {
    private let keychain: Keychain

    init(service: String = "com.longevity.app.tokens") {
        self.keychain = Keychain(service: service).accessibility(.afterFirstUnlock)
    }

    func save(_ value: String, key: String) {
        try? keychain.set(value, key: key)
    }

    func value(for key: String) -> String? {
        try? keychain.get(key)
    }

    func remove(_ key: String) {
        try? keychain.remove(key)
    }

    func clearAll() {
        try? keychain.removeAll()
    }
}

