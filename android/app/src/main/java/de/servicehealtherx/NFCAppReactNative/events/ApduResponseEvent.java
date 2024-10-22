package de.servicehealtherx.NFCAppReactNative;

public class ApduResponseEvent {
    private String responseBase64;

    public ApduResponseEvent(String responseBase64) {
        this.responseBase64 = responseBase64;
    }

    public String getResponseBase64() {
        return responseBase64;
    }
}
