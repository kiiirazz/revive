import Foundation

@MainActor
final class BiomarkerViewModel: ObservableObject {
    @Published var summary: [BiomarkerSummary] = []
    @Published var timeline: [BiomarkerTimelinePoint] = []
    @Published var selectedMarker: BiomarkerSummary?
    @Published var isLoading = false
    @Published var errorMessage: String?

    private let apiClient: APIClient

    init(apiClient: APIClient) {
        self.apiClient = apiClient
    }

    func loadSummary() async {
        isLoading = true
        defer { isLoading = false }
        do {
            summary = try await apiClient.send(.biomarkersSummary)
        } catch {
            errorMessage = "Unable to load biomarkers"
        }
    }

    func loadTimeline(for marker: BiomarkerSummary) async {
        selectedMarker = marker
        do {
            timeline = try await apiClient.send(.biomarkerTimeline(name: marker.biomarker))
        } catch {
            errorMessage = "Unable to load timeline"
        }
    }
}

