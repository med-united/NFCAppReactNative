//
//  ScannerEnvironmentExtensions.swift
//  NFCAppExpo
//
//  Created by Beatriz on 10/11/2024.
//

import SwiftUI

struct ScanControllerKey: EnvironmentKey {
    static let defaultValue: ScannerController = NFCScannerController()
}

extension EnvironmentValues {
    var scannerController: ScannerController {
        get { self[ScanControllerKey.self] }
        set { self[ScanControllerKey.self] = newValue }
    }
}
