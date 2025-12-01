import SwiftUI

struct AuthenticationFlow: View {
    @ObservedObject private var sessionManager: SessionManager
    @StateObject private var viewModel: AuthViewModel
    @State private var isLogin = true
    @State private var email = ""
    @State private var password = ""
    let onAuthenticated: () -> Void

    init(apiClient: APIClient, sessionManager: SessionManager, onAuthenticated: @escaping () -> Void = {}) {
        self._viewModel = StateObject(wrappedValue: AuthViewModel(apiClient: apiClient, sessionManager: sessionManager))
        self.sessionManager = sessionManager
        self.onAuthenticated = onAuthenticated
    }

    var body: some View {
        VStack(spacing: 24) {
            Picker("", selection: $isLogin) {
                Text("Login").tag(true)
                Text("Register").tag(false)
            }
            .pickerStyle(.segmented)

            VStack(spacing: 16) {
                TextField("Email", text: $email)
                    .textContentType(.emailAddress)
                    .keyboardType(.emailAddress)
                    .autocapitalization(.none)
                    .padding()
                    .background(.thinMaterial)
                    .cornerRadius(12)

                SecureField("Password (min 8 chars)", text: $password)
                    .textContentType(.password)
                    .padding()
                    .background(.thinMaterial)
                    .cornerRadius(12)
            }

            if let error = viewModel.errorMessage {
                Text(error)
                    .foregroundColor(.red)
            }

            Button(action: submit) {
                if viewModel.isLoading {
                    ProgressView()
                } else {
                    Text(isLogin ? "Login" : "Create Account")
                        .fontWeight(.semibold)
                        .frame(maxWidth: .infinity)
                }
            }
            .buttonStyle(.borderedProminent)
            .disabled(viewModel.isLoading || email.isEmpty || password.count < 8)

            Spacer()
        }
        .padding(24)
        .task(id: sessionManager.isAuthorized) {
            if sessionManager.isAuthorized {
                onAuthenticated()
            }
        }
    }

    private func submit() {
        guard !email.isEmpty, password.count >= 8 else { return }
        Task {
            if isLogin {
                await viewModel.login(email: email, password: password)
            } else {
                await viewModel.register(email: email, password: password)
            }
            if sessionManager.isAuthorized {
                onAuthenticated()
            }
        }
    }
}

