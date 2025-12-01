import SwiftUI

struct MainTabView: View {
    @EnvironmentObject private var env: AppEnvironment
    let onLogout: () -> Void

    var body: some View {
        TabView {
            HomeDashboardView(apiClient: env.apiClient)
                .tabItem {
                    Label("Home", systemImage: "heart.text.square")
                }

            LabReportsView(apiClient: env.apiClient)
                .tabItem {
                    Label("Labs", systemImage: "doc.text")
                }

            InsightsView(apiClient: env.apiClient)
                .tabItem {
                    Label("Insights", systemImage: "lightbulb")
                }

            ProfileView(apiClient: env.apiClient, onLogout: onLogout)
                .tabItem {
                    Label("Profile", systemImage: "person.crop.circle")
                }
        }
    }
}

