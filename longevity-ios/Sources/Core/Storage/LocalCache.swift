import Foundation

actor LocalCache {
    private let defaults: UserDefaults
    private let encoder = JSONEncoder()
    private let decoder = JSONDecoder()

    init(suiteName: String = "com.longevity.cache") {
        self.defaults = UserDefaults(suiteName: suiteName) ?? .standard
        decoder.dateDecodingStrategy = .iso8601
        encoder.dateEncodingStrategy = .iso8601
    }

    func set<Value: Codable>(_ value: Value, for key: String) throws {
        let data = try encoder.encode(value)
        defaults.set(data, forKey: key)
    }

    func value<Value: Codable>(_ type: Value.Type, for key: String) throws -> Value? {
        guard let data = defaults.data(forKey: key) else { return nil }
        return try decoder.decode(Value.self, from: data)
    }

    func remove(_ key: String) {
        defaults.removeObject(forKey: key)
    }
}

