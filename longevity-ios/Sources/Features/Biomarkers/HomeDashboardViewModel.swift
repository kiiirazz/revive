import Foundation

@MainActor
final class HomeDashboardViewModel: ObservableObject {
    @Published var topBiomarkers: [BiomarkerSummary] = []
    @Published var healthMetrics: [HealthMetricSummary] = []
    @Published var isLoading = false

    private let apiClient: APIClient

    init(apiClient: APIClient) {
        self.apiClient = apiClient
    }

    func load() async {
        isLoading = true
        defer { isLoading = false }
        async let markers: [BiomarkerSummary] = apiClient.send(.biomarkersSummary)
        async let metrics: [HealthMetricSummary] = apiClient.send(.wearableSummary)

        if let loadedMarkers = try? await markers {
            self.topBiomarkers = Array(loadedMarkers.prefix(3))
        }
        if let loadedMetrics = try? await metrics {
            self.healthMetrics = loadedMetrics
        }
    }
}

