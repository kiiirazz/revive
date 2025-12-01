import SwiftUI

struct RootView: View {
    @EnvironmentObject private var env: AppEnvironment
    @EnvironmentObject private var sessionManager: SessionManager
    @State private var completedOnboarding = false

    var body: some View {
        Group {
            if !sessionManager.isAuthorized {
                AuthenticationFlow(apiClient: env.apiClient, sessionManager: env.sessionManager) {
                    completedOnboarding = false
                }
            } else if !completedOnboarding {
                OnboardingFlow(apiClient: env.apiClient, onCompleted: { completedOnboarding = true })
            } else {
                MainTabView(onLogout: {
                    Task { await MainActor.run { sessionManager.clear() } }
                    completedOnboarding = false
                })
            }
        }
        .animation(.spring(), value: sessionManager.isAuthorized)
    }
}

