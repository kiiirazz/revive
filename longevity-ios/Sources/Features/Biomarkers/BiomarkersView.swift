import Charts
import SwiftUI

struct BiomarkersView: View {
    @StateObject private var viewModel: BiomarkerViewModel

    init(apiClient: APIClient) {
        _viewModel = StateObject(wrappedValue: BiomarkerViewModel(apiClient: apiClient))
    }

    var body: some View {
        NavigationStack {
            List {
                Section("Highlights") {
                    ForEach(viewModel.summary) { marker in
                        Button {
                            Task { await viewModel.loadTimeline(for: marker) }
                        } label: {
                            HStack {
                                VStack(alignment: .leading) {
                                    Text(marker.biomarker.capitalized)
                                        .font(.headline)
                                    Text("\(marker.value, specifier: "%.1f") \(marker.unit)")
                                        .font(.subheadline)
                                }
                                Spacer()
                                Text(marker.flag.capitalized)
                                    .font(.caption)
                                    .padding(6)
                                    .background(flagColor(marker.flag).opacity(0.2))
                                    .cornerRadius(8)
                            }
                        }
                    }
                }

                if !viewModel.timeline.isEmpty, let marker = viewModel.selectedMarker {
                    Section(marker.biomarker.capitalized) {
                        Chart(viewModel.timeline) { point in
                            LineMark(
                                x: .value("Date", point.measuredAt),
                                y: .value("Value", point.value)
                            )
                        }
                        .frame(height: 200)
                    }
                }
            }
            .navigationTitle("Biomarkers")
            .task {
                await viewModel.loadSummary()
            }
        }
    }

    private func flagColor(_ flag: String) -> Color {
        switch flag {
        case "low": return .blue
        case "high": return .red
        default: return .green
        }
    }
}

