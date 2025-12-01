import Foundation

@MainActor
final class ProfileViewModel: ObservableObject {
    @Published var profile: UserProfile?
    @Published var subscription: SubscriptionStatus?
    @Published var isSaving = false
    @Published var errorMessage: String?

    private let apiClient: APIClient

    init(apiClient: APIClient) {
        self.apiClient = apiClient
    }

    func load() async {
        do {
            profile = try await apiClient.send(.profile)
            subscription = try await apiClient.send(.subscriptionStatus)
        } catch {
            errorMessage = "Could not load profile."
        }
    }

    func update(height: Double, weight: Double) async {
        guard var profile else { return }
        profile.heightCm = height
        profile.weightKg = weight
        isSaving = true
        defer { isSaving = false }
        do {
            let _: UserProfile = try await apiClient.send(.profile, method: .put, body: profile)
            self.profile = profile
        } catch {
            errorMessage = "Unable to save profile."
        }
    }
}

