import Foundation

enum SubscriptionTier: String, Codable {
    case basic
    case pro
    case coach
}

struct AuthTokens: Codable {
    let accessToken: String
    let refreshToken: String
}

struct UserProfile: Codable, Identifiable {
    var id: UUID { UUID(uuidString: userId) ?? UUID() }
    let userId: String
    var email: String?
    var age: Int?
    var sex: String?
    var heightCm: Double?
    var weightKg: Double?
    var goals: [String]
    var healthConditions: [String]
    var consentDataSharing: Bool
    var consentWearables: Bool

    private enum CodingKeys: String, CodingKey {
        case userId = "user_id"
        case email
        case age
        case sex
        case heightCm = "height_cm"
        case weightKg = "weight_kg"
        case goals
        case healthConditions = "health_conditions"
        case consentDataSharing = "consent_data_sharing"
        case consentWearables = "consent_wearables"
    }

    init(
        userId: String,
        email: String?,
        age: Int?,
        sex: String?,
        heightCm: Double?,
        weightKg: Double?,
        goals: [String],
        healthConditions: [String],
        consentDataSharing: Bool,
        consentWearables: Bool
    ) {
        self.userId = userId
        self.email = email
        self.age = age
        self.sex = sex
        self.heightCm = heightCm
        self.weightKg = weightKg
        self.goals = goals
        self.healthConditions = healthConditions
        self.consentDataSharing = consentDataSharing
        self.consentWearables = consentWearables
    }

    init(from decoder: Decoder) throws {
        let container = try decoder.container(keyedBy: CodingKeys.self)
        userId = try container.decode(String.self, forKey: .userId)
        email = try container.decodeIfPresent(String.self, forKey: .email)
        age = try container.decodeIfPresent(Int.self, forKey: .age)
        sex = try container.decodeIfPresent(String.self, forKey: .sex)
        heightCm = try container.decodeIfPresent(Double.self, forKey: .heightCm)
        weightKg = try container.decodeIfPresent(Double.self, forKey: .weightKg)
        goals = try container.decodeIfPresent([String].self, forKey: .goals) ?? []
        healthConditions = try container.decodeIfPresent([String].self, forKey: .healthConditions) ?? []
        consentDataSharing = try container.decodeIfPresent(Bool.self, forKey: .consentDataSharing) ?? false
        consentWearables = try container.decodeIfPresent(Bool.self, forKey: .consentWearables) ?? false
    }
}

struct SubscriptionStatus: Codable {
    let tier: SubscriptionTier
    let active: Bool
    let expiresAt: Date?
}

struct LabReport: Codable, Identifiable {
    let id: String
    let labName: String?
    let uploadDate: Date
    let sampleDate: Date?
    let status: String
}

struct BiomarkerSummary: Codable, Identifiable {
    var id: String { biomarker }
    let biomarker: String
    let value: Double
    let unit: String
    let flag: String
    let measuredAt: Date
    let referenceRangeMin: Double?
    let referenceRangeMax: Double?
}

struct BiomarkerTimelinePoint: Codable, Identifiable {
    let value: Double
    let unit: String
    let measuredAt: Date

    var id: String { "\(measuredAt.timeIntervalSince1970)-\(value)" }

    private enum CodingKeys: String, CodingKey {
        case value
        case unit
        case measuredAt
    }
}

struct Insight: Codable, Identifiable {
    let id: String
    let title: String
    let content: String
    let priority: String
    let category: String
}

struct Recommendation: Codable, Identifiable {
    let id: String
    let title: String
    let description: String
    let category: String
    let priority: String
}

struct HealthMetricSummary: Codable, Identifiable {
    var id: String { metricType }
    let metricType: String
    let average: Double
    let max: Double
    let min: Double
    let samples: Int
}

