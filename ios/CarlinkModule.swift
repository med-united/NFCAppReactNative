//
//  CarlinkModule.swift
//  NFCAppExpo
//
//  Created by Beatriz on 07/11/2024.
//

import Foundation
import CoreNFC
import React

@objc(CardlinkModule)
class CardlinkModule: NSObject {
    private var session: NFCTagReaderSession?
    private let cardReaderManager = CardReaderManager()

    private var resolve: RCTPromiseResolveBlock?
    private var reject: RCTPromiseRejectBlock?
    private var canNumber: String?
    private var cardSessionId: String?

    @objc(startCardInsertionActivity:cardSessionId:resolver:rejecter:)
    func startCardInsertionActivity(_ canNumber: String, cardSessionId: String, resolve: @escaping RCTPromiseResolveBlock, reject: @escaping RCTPromiseRejectBlock) {
        guard NFCTagReaderSession.readingAvailable else {
            reject("NFC_UNSUPPORTED", "NFC is not supported on this device", nil)
            return
        }

        self.canNumber = canNumber
        self.cardSessionId = cardSessionId
        self.resolve = resolve
        self.reject = reject

        session = NFCTagReaderSession(pollingOption: .iso14443, delegate: self)
        session?.alertMessage = "Hold your card near the phone."
        session?.begin()
    }
}

extension CardlinkModule: NFCTagReaderSessionDelegate {
    func tagReaderSessionDidBecomeActive(_ session: NFCTagReaderSession) {
        return
    }

    func tagReaderSession(_ session: NFCTagReaderSession, didDetect tags: [NFCTag]) {
        guard let firstTag = tags.first else { return }

        session.connect(to: firstTag) { error in
            if let error = error {
                self.reject?("NFC_ERROR", "Failed to connect to the NFC tag: \(error.localizedDescription)", error)
                session.invalidate()
                return
            }

            Task {
                do {
                    if let canNumber = self.canNumber, let cardSessionId = self.cardSessionId {
                        _ = try await self.cardReaderManager.scanCard(canNumber: canNumber, cardSessionId: cardSessionId)
                        self.resolve?("Card scanned successfully")
                    } else {
                        self.reject?("PARAMETER_ERROR", "Required parameters are missing", nil)
                    }
                } catch {
                    self.reject?("SCAN_ERROR", "Failed to scan card: \(error.localizedDescription)", error)
                }
                
                session.invalidate()
            }
        }
    }

    func tagReaderSession(_ session: NFCTagReaderSession, didInvalidateWithError error: Error) {
        self.reject?("NFC_ERROR", "NFC session invalidated: \(error.localizedDescription)", error)
    }
}
