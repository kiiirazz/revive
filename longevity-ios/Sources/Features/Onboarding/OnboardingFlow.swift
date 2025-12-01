import SwiftUI

struct OnboardingFlow: View {
    @StateObject private var viewModel: OnboardingViewModel
    @State private var age = 30
    @State private var sex = "male"
    @State private var heightCm = 178.0
    @State private var weightKg = 75.0
    @State private var goals: Set<String> = ["longevity"]
    @State private var consentData = true
    @State private var consentWearables = true
    private let goalOptions: [(id: String, label: String)] = [
        ("longevity", "Longevity"),
        ("performance", "Performance"),
        ("sleep", "Sleep"),
        ("body_comp", "Body Composition")
    ]
    let onCompleted: () -> Void

    init(apiClient: APIClient, onCompleted: @escaping () -> Void) {
        self._viewModel = StateObject(wrappedValue: OnboardingViewModel(apiClient: apiClient))
        self.onCompleted = onCompleted
    }

    var body: some View {
        VStack(spacing: 24) {
            ProgressView(value: Double(viewModel.currentStep.rawValue), total: Double(OnboardingViewModel.Step.allCases.count))

            switch viewModel.currentStep {
            case .profile:
                profileStep
            case .consent:
                consentStep
            case .subscription:
                subscriptionStep
            }

            if let error = viewModel.errorMessage {
                Text(error).foregroundColor(.red)
            }
        }
        .padding()
        .task(id: viewModel.currentStep) {
            if viewModel.currentStep == .subscription {
                onCompleted()
            }
        }
    }

    private var profileStep: some View {
        Form {
            Section("Profile") {
                Stepper("Age: \(age)", value: $age, in: 13 ... 100)
                Picker("Sex", selection: $sex) {
                    Text("Male").tag("male")
                    Text("Female").tag("female")
                    Text("Other").tag("other")
                }
                Stepper("Height: \(Int(heightCm)) cm", value: $heightCm, in: 100 ... 220)
                Stepper("Weight: \(Int(weightKg)) kg", value: $weightKg, in: 40 ... 200)
            }
            goalSection
            Button("Save Profile") {
                Task {
                    let payload = OnboardingViewModel.ProfilePayload(
                        age: age,
                        sex: sex,
                        height_cm: heightCm,
                        weight_kg: weightKg,
                        goals: Array(goals),
                        health_conditions: []
                    )
                    _ = await viewModel.saveProfile(payload)
                }
            }
        }
    }

    private var goalSection: some View {
        Section("Goals") {
            ForEach(goalOptions, id: \.id) { option in
                Toggle(option.label, isOn: Binding(
                    get: { goals.contains(option.id) },
                    set: { isOn in
                        if isOn {
                            goals.insert(option.id)
                        } else if goals.count > 1 {
                            goals.remove(option.id)
                        }
                    }
                ))
            }
            if goals.isEmpty {
                Text("Select at least one goal").foregroundColor(.red)
            }
        }
    }

    private var consentStep: some View {
        VStack(spacing: 16) {
            Toggle("Share anonymized data for insights", isOn: $consentData)
            Toggle("Connect wearables data", isOn: $consentWearables)
            Button("Save Consents") {
                Task {
                    let payload = OnboardingViewModel.ConsentPayload(consent_data_sharing: consentData, consent_wearables: consentWearables)
                    _ = await viewModel.saveConsents(payload)
                }
            }
        }
    }

    private var subscriptionStep: some View {
        VStack(spacing: 16) {
            Text("Unlock personalized insights")
                .font(.title2.bold())
            Text("Start your Pro trial with full biomarker and wearable intelligence.")
                .multilineTextAlignment(.center)
            Button("Activate Trial") {
                Task {
                    _ = await viewModel.verifySubscription(receipt: "sandbox-receipt")
                    onCompleted()
                }
            }
            .buttonStyle(.borderedProminent)
        }
    }
}

