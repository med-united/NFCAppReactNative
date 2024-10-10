package de.servicehealtherx.NFCAppReactNative;

import android.app.Activity;
import android.content.Intent;
import com.facebook.react.bridge.Promise;
import com.facebook.react.bridge.ReactApplicationContext;
import com.facebook.react.bridge.ReactContextBaseJavaModule;
import com.facebook.react.bridge.ReactMethod;
import com.facebook.react.bridge.LifecycleEventListener;
import com.facebook.react.bridge.ActivityEventListener;
import android.util.Log;

public class CardlinkModule extends ReactContextBaseJavaModule implements LifecycleEventListener {
    private static final int NFC_REQUEST_CODE = 1;
    private Promise scanPromise;

    private final ActivityEventListener mActivityEventListener = new ActivityEventListener() {
        @Override
        public void onActivityResult(Activity activity, int requestCode, int resultCode, Intent data) {
            if (requestCode == NFC_REQUEST_CODE) {
                getReactApplicationContext().removeActivityEventListener(this);

                if (resultCode == Activity.RESULT_OK && data != null) {
                    String egkData = data.getStringExtra("egkData");
                    Log.d("CardlinkModule", egkData);
                    if (egkData != null) {
                        if (scanPromise != null) {
                            scanPromise.resolve(egkData);
                        }
                    } else {
                        if (scanPromise != null) {
                            scanPromise.reject("NFC_ERROR", "No data received from CardInsertionActivity");
                        }
                    }
                } else {
                    if (scanPromise != null) {
                        scanPromise.reject("NFC_ERROR", "NFC tag reading failed or activity canceled");
                    }
                }
                scanPromise = null;
            }
        }

        @Override
        public void onNewIntent(Intent intent) {
        }
    };

    public CardlinkModule(ReactApplicationContext reactContext) {
        super(reactContext);
        reactContext.addActivityEventListener(mActivityEventListener);
        reactContext.addLifecycleEventListener(this);  // Add lifecycle listener
    }

    @Override
    public String getName() {
        return "CardlinkModule";
    }

    @ReactMethod
    public void startCardInsertionActivity(Promise promise) {
        Activity currentActivity = getCurrentActivity();
        if (currentActivity == null) {
            promise.reject("ACTIVITY_ERROR", "Current activity is null");
            return;
        }

        scanPromise = promise;

        Intent intent = new Intent(getReactApplicationContext(), CardInsertionActivity.class);
        currentActivity.startActivityForResult(intent, NFC_REQUEST_CODE);
    }

    @Override
    public void onHostResume() {
    }

    @Override
    public void onHostPause() {
    }

    @Override
    public void onHostDestroy() {
        getReactApplicationContext().removeActivityEventListener(mActivityEventListener);
    }
}
