package de.servicehealtherx.NFCAppReactNative;

import android.app.PendingIntent;
import android.content.Intent;
import android.content.IntentFilter;
import android.nfc.NfcAdapter;
import android.nfc.Tag;
import android.nfc.tech.NfcA;
import android.nfc.tech.NfcB;
import android.nfc.tech.IsoDep;
import android.util.Log;
import android.widget.Toast;

import com.facebook.react.bridge.LifecycleEventListener;
import com.facebook.react.bridge.Promise;
import com.facebook.react.bridge.ReactApplicationContext;
import com.facebook.react.bridge.ReactContextBaseJavaModule;
import com.facebook.react.bridge.ReactMethod;

import java.io.IOException;

public class CardlinkModule extends ReactContextBaseJavaModule implements LifecycleEventListener {

    private PendingIntent pendingIntent;
    private NfcAdapter nfcAdapter;

    CardlinkModule(ReactApplicationContext context) {
        super(context);
        context.addLifecycleEventListener(this);
        nfcAdapter = NfcAdapter.getDefaultAdapter(context);
        Log.d("CardlinkModule", "NFC adapter initialized");
    }

    @Override
    public String getName() {
        return "CardlinkModule";
    }

    @Override
    public void onHostResume() {
        if (getCurrentActivity() != null && pendingIntent == null) {
            pendingIntent = PendingIntent.getActivity(
                    getReactApplicationContext(), 0,
                    new Intent(getReactApplicationContext(), getCurrentActivity().getClass())
                            .addFlags(Intent.FLAG_ACTIVITY_SINGLE_TOP),
                    PendingIntent.FLAG_MUTABLE
            );
            Log.d("CardlinkModule", "PendingIntent created");
        }
    }

    @Override
    public void onHostPause() {
    }

    @Override
    public void onHostDestroy() {
    }

    @ReactMethod
    public void startNFCDiscovery() {
        if (nfcAdapter != null && pendingIntent != null) {
            nfcAdapter.enableForegroundDispatch(
                    getCurrentActivity(), pendingIntent, null, null);
            Log.d("CardlinkModule", "NFC foreground dispatch enabled");
        } else {
            Log.e("CardlinkModule", "NFC Adapter or PendingIntent not available");
        }
    }

    @ReactMethod
    public void stopNFCDiscovery() {
        if (nfcAdapter != null) {
            nfcAdapter.disableForegroundDispatch(getCurrentActivity());
            Log.d("CardlinkModule", "NFC foreground dispatch disabled");
        }
    }
}