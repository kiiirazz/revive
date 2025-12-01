import Foundation
import SwiftUI
import UniformTypeIdentifiers

@MainActor
final class LabReportsViewModel: ObservableObject {
    @Published var reports: [LabReport] = []
    @Published var isLoading = false
    @Published var uploadProgress: Double = 0
    @Published var errorMessage: String?

    private let apiClient: APIClient

    init(apiClient: APIClient) {
        self.apiClient = apiClient
    }

    func fetchReports() async {
        isLoading = true
        defer { isLoading = false }
        do {
            reports = try await apiClient.send(.labReports)
        } catch {
            errorMessage = "Failed to load lab reports."
        }
    }

    func upload(data: Data, filename: String) async {
        isLoading = true
        defer { isLoading = false }
        do {
            let report = try await apiClient.uploadReport(data: data, filename: filename, metadata: [:])
            reports.insert(report, at: 0)
        } catch {
            errorMessage = "Upload failed."
        }
    }
}

