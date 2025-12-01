import SwiftUI

struct InsightsView: View {
    @StateObject private var viewModel: InsightsViewModel

    init(apiClient: APIClient) {
        _viewModel = StateObject(wrappedValue: InsightsViewModel(apiClient: apiClient))
    }

    var body: some View {
        NavigationStack {
            List {
                Section("Insights") {
                    ForEach(viewModel.insights) { insight in
                        VStack(alignment: .leading, spacing: 8) {
                            HStack {
                                Text(insight.title)
                                    .font(.headline)
                                Spacer()
                                Text(insight.priority.capitalized)
                                    .font(.caption)
                                    .padding(4)
                                    .background(priorityColor(insight.priority).opacity(0.2))
                                    .cornerRadius(6)
                            }
                            Text(insight.content)
                                .font(.subheadline)
                        }
                    }
                }

                Section("Recommendations") {
                    ForEach(viewModel.recommendations) { recommendation in
                        VStack(alignment: .leading, spacing: 6) {
                            Text(recommendation.title).font(.headline)
                            Text(recommendation.description).font(.subheadline)
                        }
                    }
                }
            }
            .navigationTitle("Insights")
            .toolbar {
                ToolbarItem(placement: .primaryAction) {
                    Button("Refresh") {
                        Task { await viewModel.generate() }
                    }
                }
            }
            .task {
                await viewModel.load()
            }
        }
    }

    private func priorityColor(_ priority: String) -> Color {
        switch priority {
        case "high": return .red
        case "medium": return .orange
        default: return .blue
        }
    }
}

