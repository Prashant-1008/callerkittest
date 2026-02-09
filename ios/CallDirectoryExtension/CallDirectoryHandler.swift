import Foundation
import CallKit

/// Call Directory Extension: runs in a separate process when the system needs to resolve caller ID.
/// Adds identification (and optionally blocking) for known spam numbers.
/// Label appears on the native iOS call screen below the phone number — no popup, no private API.
class CallDirectoryHandler: CXCallDirectoryProvider {

  // MARK: - Static spam list (can later be loaded from UserDefaults/App Group or file)
  // Phone numbers MUST include country code. Example: India = 91, so 7011175102 → 917011175102.
  // Numbers must be added in ascending order (required by addIdentificationEntry).
  private static var spamEntries: [(number: Int64, label: String)] {
    [
      (917011175102, "Spam"),  // 7011175102 (India +91) — shows as "Spam" or use "Fraud Number" / "Loan Scam"
      // Add more: (919876543210, "Loan Scam"), or load from App Group / JSON
    ]
  }

  override func beginRequest(with context: CXCallDirectoryExtensionContext) {
    context.delegate = self

    // Identification only (blocking = false). To block calls, use addBlockingEntry.
    let sorted = Self.spamEntries.sorted { $0.number < $1.number }

    for (number, label) in sorted {
      context.addIdentificationEntry(withNextSequentialPhoneNumber: number, label: label)
    }

    context.completeRequest()
  }
}

// MARK: - CXCallDirectoryExtensionContextDelegate
extension CallDirectoryHandler: CXCallDirectoryExtensionContextDelegate {

  func requestFailed(for extensionContext: CXCallDirectoryExtensionContext, withError error: Error) {
    NSLog("CallDirectoryExtension requestFailed: \(error.localizedDescription)")
  }
}
