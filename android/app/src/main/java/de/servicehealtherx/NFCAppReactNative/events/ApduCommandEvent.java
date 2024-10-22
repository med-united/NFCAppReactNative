package de.servicehealtherx.NFCAppReactNative;

public class ApduCommandEvent {
    private final String apduBase64;

    public ApduCommandEvent(String apduBase64) {
        this.apduBase64 = apduBase64;
    }

    public String getApduBase64() {
        return apduBase64;
    }
}
