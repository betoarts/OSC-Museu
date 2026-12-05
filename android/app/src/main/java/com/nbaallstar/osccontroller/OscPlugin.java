package com.nbaallstar.osccontroller;

import com.getcapacitor.JSArray;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.annotation.CapacitorPlugin;
import com.getcapacitor.PluginMethod;

import java.io.ByteArrayOutputStream;
import java.net.DatagramPacket;
import java.net.DatagramSocket;
import java.net.InetAddress;
import java.nio.ByteBuffer;
import java.nio.ByteOrder;
import java.nio.charset.StandardCharsets;

@CapacitorPlugin(name = "Osc")
public class OscPlugin extends Plugin {
    @PluginMethod
    public void send(PluginCall call) {
        String address = call.getString("address");
        Integer value = call.getInt("value", 1);
        Integer port = call.getInt("port", 7000);
        JSArray hosts = call.getArray("hosts");

        if (address == null || !address.startsWith("/")) {
            call.reject("A valid OSC address is required.");
            return;
        }

        if (hosts == null || hosts.length() == 0) {
            call.reject("At least one OSC destination is required.");
            return;
        }

        new Thread(() -> {
            try (DatagramSocket socket = new DatagramSocket()) {
                byte[] message = createIntegerMessage(address, value);

                for (int index = 0; index < hosts.length(); index++) {
                    String host = hosts.getString(index);
                    DatagramPacket packet = new DatagramPacket(
                        message,
                        message.length,
                        InetAddress.getByName(host),
                        port
                    );
                    socket.send(packet);
                }

                call.resolve();
            } catch (Exception exception) {
                call.reject("Unable to send OSC message.", exception);
            }
        }).start();
    }

    private byte[] createIntegerMessage(String address, int value) {
        ByteArrayOutputStream message = new ByteArrayOutputStream();
        writeOscString(message, address);
        writeOscString(message, ",i");
        byte[] valueBytes = ByteBuffer.allocate(4).order(ByteOrder.BIG_ENDIAN).putInt(value).array();
        message.write(valueBytes, 0, valueBytes.length);
        return message.toByteArray();
    }

    private void writeOscString(ByteArrayOutputStream output, String value) {
        byte[] encodedValue = value.getBytes(StandardCharsets.UTF_8);
        output.write(encodedValue, 0, encodedValue.length);
        output.write(0);

        while (output.size() % 4 != 0) {
            output.write(0);
        }
    }
}
