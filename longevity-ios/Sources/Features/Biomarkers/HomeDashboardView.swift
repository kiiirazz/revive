import SwiftUI

struct HomeDashboardView: View {
    @StateObject private var viewModel: HomeDashboardViewModel

    init(apiClient: APIClient) {
        _viewModel = StateObject(wrappedValue: HomeDashboardViewModel(apiClient: apiClient))
    }

    var body: some View {
        NavigationStack {
            ScrollView {
                VStack(alignment: .leading, spacing: 24) {
                    Text("Key Biomarkers")
                        .font(.headline)
                    ForEach(viewModel.topBiomarkers) { marker in
                        HStack {
                            VStack(alignment: .leading) {
                                Text(marker.biomarker.capitalized)
                                Text("\(marker.value, specifier: "%.1f") \(marker.unit)")
                                    .font(.title2.bold())
                            }
                            Spacer()
                            Text(marker.flag.uppercased())
                                .font(.caption)
                                .padding(6)
                                .background(flagColor(marker.flag).opacity(0.2))
                                .cornerRadius(8)
                        }
                        .padding()
                        .background(.thinMaterial)
                        .cornerRadius(16)
                    }

                    Text("Wearable Summary")
                        .font(.headline)
                    ForEach(viewModel.healthMetrics) { metric in
                        VStack(alignment: .leading) {
                            Text(metric.metricType.capitalized).font(.subheadline)
                            ProgressView(value: metric.average / max(metric.max, 1))
                        }
                        .padding()
                        .background(Color.blue.opacity(0.1))
                        .cornerRadius(12)
                    }
                }
                .padding()
            }
            .navigationTitle("Dashboard")
            .task {
                await viewModel.load()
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

