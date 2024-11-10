//
//  CardReaderManager.swift
//  NFCAppExpo
//
//  Created by Beatriz on 08/11/2024.
//

import Foundation
import GemCommonsKit
import HealthCardAccess
import HealthCardControl
import CardReaderAccess
import CardReaderProviderApi
import Combine
import NFCCardReaderProvider
import CoreNFC

public class CardReaderManager {
    
    private let nfcScannerController: NFCScannerController
    
    public init() {
        self.nfcScannerController = NFCScannerController()
    }
    
    public func scanCard(canNumber: String, cardSessionId: String) async throws -> Data {
        let cardData = await nfcScannerController.readEgkData(can: canNumber, cardSessionId: cardSessionId)
        
        guard let cardData = cardData else {
            throw NFCHealthCardSessionError.couldNotInitializeSession
        }
        
        return cardData
    }
}

