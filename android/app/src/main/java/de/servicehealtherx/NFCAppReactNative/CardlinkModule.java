package de.servicehealtherx.NFCAppReactNative;

import android.util.Log;
import android.widget.Toast;
import android.nfc.NfcAdapter;

import com.facebook.react.bridge.Promise;
import com.facebook.react.bridge.ReactApplicationContext;
import com.facebook.react.bridge.ReactContextBaseJavaModule;
import com.facebook.react.bridge.ReactMethod;
import org.greenrobot.eventbus.EventBus;
import org.greenrobot.eventbus.Subscribe;

import de.gematik.ti.cardreader.provider.api.command.IResponseApdu;
import de.gematik.ti.cardreader.provider.nfc.control.NfcCardChecker;
import de.gematik.ti.cardreader.provider.nfc.entities.NfcCardReader;
import de.gematik.ti.cardreader.provider.api.card.ICard;
import de.gematik.ti.cardreader.provider.api.card.ICardChannel;
import de.gematik.ti.cardreader.provider.api.command.IResponseApdu;
import de.gematik.ti.cardreader.provider.api.command.CommandApdu;
import de.gematik.ti.healthcardaccess.HealthCard;
import de.gematik.ti.openhealthcard.events.request.RequestPaceKeyEvent;
import de.gematik.ti.openhealthcard.events.response.entities.PaceKey;
import de.gematik.ti.healthcard.control.common.pace.TrustedChannelPaceKeyExchange;
import de.gematik.ti.healthcardaccess.operation.ResultOperation;

public class CardlinkModule extends ReactContextBaseJavaModule {

    private static final String TAG = "CardlinkModule";
    private HealthCard healthCard;
    private String canNumber = "634344";

    private NfcCardReader nfcCardReader;
    private NfcAdapter nfcAdapter;
    private NfcCardChecker nfcCardChecker;

    CardlinkModule(ReactApplicationContext context) {
        super(context);
        nfcAdapter = NfcAdapter.getDefaultAdapter(context);
        nfcCardReader = new NfcCardReader(nfcAdapter, context);
        nfcCardChecker = new NfcCardChecker(nfcCardReader);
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

    @Subscribe
    public void onPaceKeyEvent(RequestPaceKeyEvent event) {
        ICard card = event.getCard();
        try {
            healthCard = new HealthCard(card);
            Log.d(TAG, "Card found");

            ResultOperation<PaceKey> resultOperation = new TrustedChannelPaceKeyExchange(healthCard, canNumber).negotiatePaceKey();

            resultOperation.subscribe(
                    paceKey -> {
                        Log.d(TAG, "PaceKey negotiated successfully: " + paceKey.toString());
                        event.getResponseListener().handlePaceKey(paceKey);
                    },
                    throwable -> {
                        Log.e(TAG, "PaceKey negotiation failed! " + throwable.getMessage());
                        handlePaceKeyError(throwable);
                        return null;
                    }
            );
        } catch (Exception e) {
            Log.e(TAG, "Error during card communication", e);
            showToast("Error reading card");
        }
    }

    private void handlePaceKeyError(Throwable throwable) {
        Log.e(TAG, "PaceKey negotiation error: " + throwable.getMessage());
    }
}
