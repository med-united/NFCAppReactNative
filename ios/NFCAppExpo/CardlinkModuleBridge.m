//
//  CardlinkModuleBridge.m
//  NFCAppExpo
//
//  Created by Beatriz on 07/11/2024.
//

#import <React/RCTBridgeModule.h>
#import <React/RCTEventEmitter.h>

@interface RCT_EXTERN_MODULE(CardlinkModule, RCTEventEmitter)

RCT_EXTERN_METHOD(startCardInsertionActivity:(NSString *)canNumber
                  cardSessionId:(NSString *)cardSessionId
                  resolver:(RCTPromiseResolveBlock)resolve
                  rejecter:(RCTPromiseRejectBlock)reject)

RCT_EXTERN_METHOD(handleFirstSendAPDU:(NSString *)payload)

RCT_EXTERN_METHOD(finishCardInsertionActivity)

@end
