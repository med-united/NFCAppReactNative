package de.servicehealtherx.NFCAppReactNative;

import android.app.PendingIntent;
import android.content.Intent;
import android.nfc.NfcAdapter;
import android.os.Bundle;
import android.util.Log;
import androidx.appcompat.app.AppCompatActivity;

public class CardInsertionActivity extends AppCompatActivity {

    private NfcAdapter nfcAdapter;
    private PendingIntent pendingIntent;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        Log.d("CardInsertionActivity", "onCreate called");

        Log.d("CardInsertionActivity", "Setting content view with activity_card_insertion");
        setContentView(R.layout.activity_card_insertion);


        nfcAdapter = NfcAdapter.getDefaultAdapter(this);

        if (nfcAdapter != null) {
            Intent intent = new Intent(this, getClass()).addFlags(Intent.FLAG_ACTIVITY_SINGLE_TOP);
            pendingIntent = PendingIntent.getActivity(this, 0, intent, PendingIntent.FLAG_MUTABLE);
        } else {
            Log.e("CardInsertionActivity", "NFC Adapter not available");
            finish();
        }
    }

    @Override
    protected void onResume() {
        super.onResume();
        startNFCDiscovery();
        Log.d("CardInsertionActivity", "onResume called");
    }

    private void startNFCDiscovery() {
        if (nfcAdapter != null) {
            nfcAdapter.enableForegroundDispatch(this, pendingIntent, null, null);
            Log.d("CardInsertionActivity", "NFC discovery started");
        }
    }

    @Override
    protected void onNewIntent(Intent intent) {
        super.onNewIntent(intent);
        Log.d("CardInsertionActivity", "New NFC Intent received");

        if (NfcAdapter.ACTION_TAG_DISCOVERED.equals(intent.getAction())) {
            Log.d("CardInsertionActivity", "NFC Tag discovered!");

            Intent returnIntent = new Intent();
            returnIntent.putExtra("nfcTag", "Sample NFC Tag Data");
            Log.d("CardInsertionActivity", "Setting result: RESULT_OK");
            setResult(RESULT_OK, returnIntent);
            finish();
        } else {
            setResult(RESULT_CANCELED);
            finish();
        }
    }

    @Override
    protected void onPause() {
        super.onPause();
        nfcAdapter.disableForegroundDispatch(this);
        Log.d("CardInsertionActivity", "onPause called");
    }

    @Override
    protected void onStop() {
        super.onStop();
        Log.d("CardInsertionActivity", "onStop called");
    }

    @Override
    protected void onDestroy() {
        super.onDestroy();
        Log.d("CardInsertionActivity", "onDestroy called");
    }
}
