import XCTest
@testable import LongevityApp

final class LongevityAppTests: XCTestCase {
    func testSessionManagerStoresTokens() async {
        let keychain = KeychainStorage(service: "com.longevity.tests")
        let manager = SessionManager(keychain: keychain)
        let tokens = AuthTokens(accessToken: "abc", refreshToken: "def")
        await MainActor.run {
            manager.update(tokens: tokens)
        }
        XCTAssertTrue(await MainActor.run { manager.isAuthorized })
    }
}

