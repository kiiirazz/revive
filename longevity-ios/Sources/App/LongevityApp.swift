import SwiftUI

@main
struct LongevityApp: App {
    @StateObject private var environment = AppEnvironment()

    var body: some Scene {
        WindowGroup {
            RootView()
                .environmentObject(environment)
                .environmentObject(environment.sessionManager)
        }
    }
}

