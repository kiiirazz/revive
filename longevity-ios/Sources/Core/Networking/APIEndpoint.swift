import Foundation

enum APIEndpoint {
    case register
    case login
    case refresh
    case profile
    case profileConsents
    case subscriptionVerify
    case subscriptionStatus
    case labReports
    case labReport(id: String)
    case labReportUpload
    case biomarkers
    case biomarkersSummary
    case biomarkerTimeline(name: String)
    case wearableSync
    case wearableSummary
    case insights
    case recommendations
    case insightsGenerate

    var path: String {
        let base = "/api/v1"
        switch self {
        case .register: return "\(base)/auth/register"
        case .login: return "\(base)/auth/login"
        case .refresh: return "\(base)/auth/refresh"
        case .profile: return "\(base)/profile"
        case .profileConsents: return "\(base)/profile/consents"
        case .subscriptionVerify: return "\(base)/subscriptions/verify-receipt"
        case .subscriptionStatus: return "\(base)/subscriptions/status"
        case .labReports: return "\(base)/lab-reports"
        case .labReport(let id): return "\(base)/lab-reports/\(id)"
        case .labReportUpload: return "\(base)/lab-reports/upload"
        case .biomarkers: return "\(base)/biomarkers"
        case .biomarkersSummary: return "\(base)/biomarkers/summary"
        case .biomarkerTimeline(let name): return "\(base)/biomarkers/\(name)/timeline"
        case .wearableSync: return "\(base)/wearables/apple-health/sync"
        case .wearableSummary: return "\(base)/wearables/apple-health/summary"
        case .insights: return "\(base)/insights"
        case .recommendations: return "\(base)/insights/recommendations"
        case .insightsGenerate: return "\(base)/insights/generate"
        }
    }
}

