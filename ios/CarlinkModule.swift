//
//  CardlinkModule.swift
//  NFCAppExpo
//
//  Created by Beatriz on 07/11/2024.
//

import Foundation
import CoreNFC
import React

@objc(CardlinkModule)
class CardlinkModule: NSObject {
    private let cardReaderManager = CardReaderManager()

    private var resolve: RCTPromiseResolveBlock?
    private var reject: RCTPromiseRejectBlock?

    @objc(startCardInsertionActivity:cardSessionId:resolver:rejecter:)
    func startCardInsertionActivity(_ canNumber: String, cardSessionId: String, resolve: @escaping RCTPromiseResolveBlock, reject: @escaping RCTPromiseRejectBlock) {
        
        print("startCardInsertionActivity called with canNumber: \(canNumber), cardSessionId: \(cardSessionId)")
        
        self.resolve = resolve
        self.reject = reject

        Task {
            do {
                print("Attempting to scan card with canNumber: \(canNumber), cardSessionId: \(cardSessionId)")
                _ = try await self.cardReaderManager.scanCard(canNumber: canNumber, cardSessionId: cardSessionId)
                print("Card scanned successfully.")
                self.resolve?("Card scanned successfully")
            } catch {
                print("Failed to scan card: \(error.localizedDescription)")
                self.reject?("SCAN_ERROR", "Failed to scan card: \(error.localizedDescription)", error)
            }
        }
    }
}
