import SwiftUI

struct ProfileView: View {
    @StateObject private var viewModel: ProfileViewModel
    let onLogout: () -> Void

    init(apiClient: APIClient, onLogout: @escaping () -> Void) {
        _viewModel = StateObject(wrappedValue: ProfileViewModel(apiClient: apiClient))
        self.onLogout = onLogout
    }

    var body: some View {
        NavigationStack {
            Form {
                Section("Profile") {
                    Text(viewModel.profile?.email ?? "--")
                    Stepper("Height: \(Int(viewModel.profile?.heightCm ?? 0)) cm", value: Binding(
                        get: { viewModel.profile?.heightCm ?? 0 },
                        set: { viewModel.profile?.heightCm = $0 }
                    ), in: 100 ... 220)
                    Stepper("Weight: \(Int(viewModel.profile?.weightKg ?? 0)) kg", value: Binding(
                        get: { viewModel.profile?.weightKg ?? 0 },
                        set: { viewModel.profile?.weightKg = $0 }
                    ), in: 35 ... 200)
                    Button("Save Changes") {
                        Task {
                            await viewModel.update(
                                height: viewModel.profile?.heightCm ?? 0,
                                weight: viewModel.profile?.weightKg ?? 0
                            )
                        }
                    }
                }

                Section("Subscription") {
                    Text(viewModel.subscription?.tier.rawValue.capitalized ?? "Unknown")
                    if let expires = viewModel.subscription?.expiresAt {
                        Text("Renews \(expires, style: .date)")
                    }
                }

                Section("Connections") {
                    NavigationLink("Manage Apple Health") {
                        WearablesSettingsView()
                    }
                }

                Section {
                    Button(role: .destructive, action: onLogout) {
                        Text("Logout")
                    }
                }
            }
            .navigationTitle("Profile")
            .task {
                await viewModel.load()
            }
        }
    }
}

