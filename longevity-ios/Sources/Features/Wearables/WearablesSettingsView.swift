import SwiftUI

struct WearablesSettingsView: View {
    @StateObject private var manager = HealthKitManager()
    @State private var statusMessage = "Not Connected"

    var body: some View {
        Form {
            Section("Apple Health") {
                Text(statusMessage)
                Button("Request Access") {
                    Task {
                        do {
                            try await manager.requestAuthorization()
                            let metrics = try await manager.fetchRecentMetrics()
                            statusMessage = "Synced \(metrics.count) metrics"
                        } catch {
                            statusMessage = "Failed to sync"
                        }
                    }
                }
            }
        }
        .navigationTitle("Wearables")
    }
}

