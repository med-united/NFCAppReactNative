package de.servicehealtherx.NFCAppReactNative;

import android.widget.Toast;
import com.facebook.react.bridge.ReactApplicationContext;
import com.facebook.react.bridge.ReactContextBaseJavaModule;
import com.facebook.react.bridge.ReactMethod;
import android.util.Log;

public class CardlinkModule extends ReactContextBaseJavaModule {

    private static final String TAG = "CardlinkModule";

    CardlinkModule(ReactApplicationContext context) {
        super(context);
        Log.d(TAG, "CardlinkModule initialized");
    }

    @Override
    public String getName() {
        return "CardlinkModule";
    }

    @ReactMethod
    public void showToast(String message) {
        Toast.makeText(getReactApplicationContext(), message, Toast.LENGTH_LONG).show();
    }
}
