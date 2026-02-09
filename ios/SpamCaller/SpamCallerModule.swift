import Foundation
import CallKit
import React

private let kCallDirectoryExtensionIdentifier = "com.spamcaller.app.CallDirectoryExtension"

@objc(SpamCallerModule)
class SpamCallerModule: NSObject {

  @objc
  static func requiresMainQueueSetup() -> Bool {
    return false
  }

  /// Reloads the Call Directory extension so the system picks up the latest spam list.
  /// Call this after the user enables "Spam Protection" in the app.
  /// User must also enable the app in Settings → Phone → Call Blocking & Identification.
  @objc
  func reloadCallDirectory(_ resolve: @escaping RCTPromiseResolveBlock, reject: @escaping RCTPromiseRejectBlock) {
    CXCallDirectoryManager.sharedInstance.reloadExtension(withIdentifier: kCallDirectoryExtensionIdentifier) { error in
      if let error = error as NSError? {
        let message = error.localizedDescription
        reject("CALL_DIRECTORY_ERROR", message, error)
        return
      }
      resolve(nil)
    }
  }

  /// Returns whether the Call Directory extension is currently enabled in system settings.
  @objc
  func getExtensionEnabled(_ resolve: @escaping RCTPromiseResolveBlock, reject: @escaping RCTPromiseRejectBlock) {
    CXCallDirectoryManager.sharedInstance.getEnabledStatus(forExtensionWithIdentifier: kCallDirectoryExtensionIdentifier) { status, error in
      if let error = error as NSError? {
        reject("CALL_DIRECTORY_ERROR", error.localizedDescription, error)
        return
      }
      switch status {
      case .enabled:
        resolve(true)
      case .disabled:
        resolve(false)
      case .unknown:
        resolve(NSNull())
      @unknown default:
        resolve(NSNull())
      }
    }
  }
}
