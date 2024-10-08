package de.servicehealtherx.NFCAppReactNative;

import android.app.Activity;
import android.content.Intent;
import android.util.Log;
import com.facebook.react.bridge.ReactApplicationContext;
import com.facebook.react.bridge.ReactContext;
import com.facebook.react.bridge.ReactMethod;
import com.facebook.react.bridge.Promise;
import com.facebook.react.modules.core.DeviceEventManagerModule;
import com.facebook.react.bridge.ReactContextBaseJavaModule;
import com.facebook.react.bridge.ActivityEventListener;

public class CardlinkModule extends ReactContextBaseJavaModule {
    private static final int NFC_REQUEST_CODE = 1;

    public CardlinkModule(ReactApplicationContext reactContext) {
        super(reactContext);
    }

    @Override
    public String getName() {
        return "CardlinkModule";
    }

    @ReactMethod
    public void startCardInsertionActivity(Promise promise) {
        Intent intent = new Intent(getReactApplicationContext(), CardInsertionActivity.class);
        getCurrentActivity().startActivityForResult(intent, NFC_REQUEST_CODE);

        ActivityEventListener listener = new ActivityEventListener() {
            @Override
            public void onActivityResult(Activity activity, int requestCode, int resultCode, Intent data) {
                if (requestCode == NFC_REQUEST_CODE) {
                    getReactApplicationContext().removeActivityEventListener(this);

                    if (resultCode == Activity.RESULT_OK && data != null) {
                        String nfcTag = data.getStringExtra("nfcTag");
                        promise.resolve(nfcTag);
                    } else {
                        promise.reject("NFC_ERROR", "NFC tag reading failed");
                    }
                }
            }

            @Override
            public void onNewIntent(Intent intent) {
            }
        };
        getReactApplicationContext().addActivityEventListener(listener);
    }
}
