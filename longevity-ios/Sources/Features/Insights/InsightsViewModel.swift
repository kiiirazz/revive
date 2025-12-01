import Foundation

@MainActor
final class InsightsViewModel: ObservableObject {
    @Published var insights: [Insight] = []
    @Published var recommendations: [Recommendation] = []
    @Published var isLoading = false
    @Published var errorMessage: String?

    private let apiClient: APIClient

    init(apiClient: APIClient) {
        self.apiClient = apiClient
    }

    func load() async {
        isLoading = true
        defer { isLoading = false }
        do {
            insights = try await apiClient.send(.insights)
            recommendations = try await apiClient.send(.recommendations)
        } catch {
            errorMessage = "Unable to load insights."
        }
    }

    func generate() async {
        do {
            insights = try await apiClient.send(.insightsGenerate, method: .post, body: EmptyPayload())
        } catch {
            errorMessage = "Failed to refresh insights."
        }
    }

    private struct EmptyPayload: Encodable {}
}

