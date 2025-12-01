import PhotosUI
import SwiftUI

struct LabReportsView: View {
    @StateObject private var viewModel: LabReportsViewModel
    @State private var showPicker = false
    @State private var selectedItem: PhotosPickerItem?

    init(apiClient: APIClient) {
        _viewModel = StateObject(wrappedValue: LabReportsViewModel(apiClient: apiClient))
    }

    var body: some View {
        NavigationStack {
            List {
                ForEach(viewModel.reports) { report in
                    VStack(alignment: .leading, spacing: 4) {
                        Text(report.labName ?? "Unknown Lab")
                            .font(.headline)
                        Text(report.uploadDate, style: .date)
                            .font(.subheadline)
                            .foregroundColor(.secondary)
                        Text(report.status.capitalized)
                            .font(.caption)
                            .padding(6)
                            .background(statusColor(report.status).opacity(0.2))
                            .cornerRadius(8)
                    }
                }
            }
            .toolbar {
                ToolbarItem(placement: .primaryAction) {
                    Button {
                        showPicker = true
                    } label: {
                        Image(systemName: "square.and.arrow.up")
                    }
                }
            }
            .navigationTitle("Lab Reports")
            .photosPicker(isPresented: $showPicker, selection: $selectedItem, matching: .images)
            .task {
                await viewModel.fetchReports()
            }
            .onChange(of: selectedItem) { item in
                guard let item else { return }
                Task {
                    let filename = item.itemIdentifier ?? "report-\(UUID().uuidString).pdf"
                    if let data = try? await item.loadTransferable(type: Data.self) {
                        await viewModel.upload(data: data, filename: filename)
                    }
                }
            }
        }
    }

    private func statusColor(_ status: String) -> Color {
        switch status {
        case "parsed": return .green
        case "pending_parsing": return .yellow
        default: return .orange
        }
    }
}

