import Foundation
import HealthKit

final class HealthKitManager: ObservableObject {
    private let store = HKHealthStore()
    private let metrics: [HKQuantityTypeIdentifier] = [
        .heartRate,
        .restingHeartRate,
        .heartRateVariabilitySDNN,
        .stepCount,
        .activeEnergyBurned
    ]

    func requestAuthorization() async throws {
        guard HKHealthStore.isHealthDataAvailable() else { return }
        let types = Set(metrics.compactMap { HKObjectType.quantityType(forIdentifier: $0) } + [HKObjectType.categoryType(forIdentifier: .sleepAnalysis)].compactMap { $0 })
        try await store.requestAuthorization(toShare: [], read: types)
    }

    func fetchRecentMetrics() async throws -> [HealthMetricSummary] {
        guard HKHealthStore.isHealthDataAvailable() else { return [] }
        var summaries: [HealthMetricSummary] = []
        for identifier in metrics {
            guard let type = HKObjectType.quantityType(forIdentifier: identifier) else { continue }
            let samples = try await querySamples(type: type)
            let values = samples.map { $0.quantity.doubleValue(for: .init(from: "count/min")) }
            guard let average = values.average else { continue }
            summaries.append(.init(metricType: identifier.rawValue, average: average, max: values.max() ?? average, min: values.min() ?? average, samples: values.count))
        }
        return summaries
    }

    private func querySamples(type: HKQuantityType) async throws -> [HKQuantitySample] {
        let startDate = Calendar.current.date(byAdding: .day, value: -7, to: Date())
        let predicate = HKQuery.predicateForSamples(withStart: startDate, end: Date())
        let descriptor = HKSampleQueryDescriptor(
            predicates: [.quantitySample(type: type, predicate: predicate)],
            sortDescriptors: [SortDescriptor(\HKQuantitySample.startDate, order: .reverse)],
            limit: 100
        )
        return try await descriptor.result(for: store)
    }
}

private extension Array where Element == Double {
    var average: Double? {
        guard !isEmpty else { return nil }
        return reduce(0, +) / Double(count)
    }
}

