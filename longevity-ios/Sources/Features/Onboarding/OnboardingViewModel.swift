import Foundation

@MainActor
final class OnboardingViewModel: ObservableObject {
    enum Step: Int, CaseIterable {
        case profile
        case consent
        case subscription
    }

    @Published var currentStep: Step = .profile
    @Published var isLoading = false
    @Published var errorMessage: String?

    private let apiClient: APIClient

    init(apiClient: APIClient) {
        self.apiClient = apiClient
    }

    struct ProfilePayload: Encodable {
        var age: Int
        var sex: String
        var height_cm: Double
        var weight_kg: Double
        var goals: [String]
        var health_conditions: [String]
    }

    struct ConsentPayload: Encodable {
        var consent_data_sharing: Bool
        var consent_wearables: Bool
    }

    private struct Envelope<T: Decodable>: Decodable {
        let success: Bool
        let data: T
    }

    struct ReceiptPayload: Encodable {
        var receiptData: String
    }

    func saveProfile(_ payload: ProfilePayload) async -> Bool {
        await perform(step: .profile) {
            let _: Envelope<UserProfile> = try await apiClient.send(.profile, method: .put, body: payload)
        }
    }

    func saveConsents(_ payload: ConsentPayload) async -> Bool {
        await perform(step: .consent) {
            let _: Envelope<UserProfile> = try await apiClient.send(.profileConsents, method: .put, body: payload)
        }
    }

    func verifySubscription(receipt: String) async -> Bool {
        await perform(step: .subscription) {
            struct VerifyResponse: Decodable { let status: String }
            let _: VerifyResponse = try await apiClient.send(.subscriptionVerify, method: .post, body: ReceiptPayload(receiptData: receipt))
        }
    }

    private func perform(step: Step, action: () async throws -> Void) async -> Bool {
        isLoading = true
        errorMessage = nil
        defer { isLoading = false }
        do {
            try await action()
            currentStep = Step(rawValue: step.rawValue + 1) ?? .subscription
            return true
        } catch {
            print("Onboarding step \(step) failed: \(error)")
            errorMessage = error.localizedDescription.isEmpty ? "Something went wrong. Please retry." : error.localizedDescription
            return false
        }
    }
}

