//
//  CardlinkModuleBridge.m
//  NFCAppExpo
//
//  Created by Beatriz on 07/11/2024.
//

#import <React/RCTBridgeModule.h>

@interface RCT_EXTERN_MODULE(CardlinkModule, NSObject)

RCT_EXTERN_METHOD(startCardInsertionActivity:(NSString *)canNumber
                  cardSessionId:(NSString *)cardSessionId
                  resolver:(RCTPromiseResolveBlock)resolve
                  rejecter:(RCTPromiseRejectBlock)reject)

@end

