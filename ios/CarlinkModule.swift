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
class CardlinkModule: RCTEventEmitter {
    private let cardReaderManager = CardReaderManager()

    private var resolve: RCTPromiseResolveBlock?
    private var reject: RCTPromiseRejectBlock?
    
    override init() {
        super.init()
        
        NotificationCenter.default.addObserver(self, selector: #selector(sendBackEgkDataReceived(notification:)), name: .egkDataReceived, object: nil)
        NotificationCenter.default.addObserver(self, selector: #selector(sendBackFirstSendApduResponse(notification:)), name: .receivedFirstSendAPDUResponse, object: nil)
        NotificationCenter.default.addObserver(self, selector: #selector(sendBackSecondSendApduResponse(notification:)), name: .receivedSecondSendAPDUResponse, object: nil)
    }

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

    @objc(handleFirstSendAPDU:)
    func handleFirstSendAPDU(_ payload: String) {
        print("handleFirstSendAPDU")
        print("Payload received: \(payload)")

        struct CallCounter {
            static var count = 0
        }

        CallCounter.count += 1
        
        if let jsonData = payload.data(using: .utf8) {
            do {
                if let payloadJson = try JSONSerialization.jsonObject(with: jsonData, options: []) as? [String: Any],
                    let cardSessionId = payloadJson["cardSessionId"] as? String,
                    let apdu = payloadJson["apdu"] as? String {
                      
                    print("Payload from sendAPDU message: \(apdu)")
                    print("CorrelationID from sendAPDU message: \(cardSessionId)")
                      
                    let apduCommand: [String: Any] = ["payload": apdu]
                    
                    if CallCounter.count == 1 {
                        NotificationCenter.default.post(name: .sendFirstSendAPDUCommandReceived, object: apduCommand)
                    } else if CallCounter.count == 2 {
                        NotificationCenter.default.post(name: .sendSecondSendAPDUCommandReceived, object: apduCommand)
                    } else {
                        print("Function called more than twice.")
                    }
                      
                } else {
                    print("Failed to parse the payload JSON.")
                }
            } catch {
                print("Error decoding JSON: \(error.localizedDescription)")
            }
        } else {
            print("Failed to convert payload to Data.")
        }
    }
  
    @objc
    func finishCardInsertionActivity() {
        print("finishCardInsertionActivity")
    }

    @objc private func sendBackEgkDataReceived(notification: Notification) {
        guard let jsonData = notification.object as? Data,
        let jsonString = String(data: jsonData, encoding: .utf8) else {
            print("Invalid JSON data received in notification")
            return
        }
        DispatchQueue.main.async {
            self.sendEvent(withName: "onEgkDataEvent", body: jsonString)
            print("Event emitted: onEgkDataEvent")
        }
    }
  
    @objc private func sendBackFirstSendApduResponse(notification: Notification) {
        guard let jsonData = notification.object as? Data,
        let jsonString = String(data: jsonData, encoding: .utf8) else {
            print("Invalid JSON data received in notification")
            return
        }
        DispatchQueue.main.async {
            self.sendEvent(withName: "onApduResponseEvent", body: jsonString)
            print("Event emitted: onApduResponseEvent")
        }
    }
  
    @objc private func sendBackSecondSendApduResponse(notification: Notification) {
        guard let jsonData = notification.object as? Data,
        let jsonString = String(data: jsonData, encoding: .utf8) else {
            print("Invalid JSON data received in notification")
            return
        }
        DispatchQueue.main.async {
            self.sendEvent(withName: "onApduResponseEvent", body: jsonString)
            print("Event emitted: onApduResponseEvent")
        }
    }
    
    override func supportedEvents() -> [String]! {
      return ["onEgkDataEvent", "onApduResponseEvent"]
    }
    
    deinit {
      NotificationCenter.default.removeObserver(self, name: .egkDataReceived, object: nil)
    }
}
