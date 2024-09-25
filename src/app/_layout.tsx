import { useEffect } from "react";
import { Loading } from "@shared/components";
import { Stack } from "expo-router";
import MaterialCommunityIcons from "@expo/vector-icons/MaterialCommunityIcons";
import { useFonts } from "expo-font";

export {
    ErrorBoundary,
} from "expo-router";

const RootLayout = () => {
    const [loaded, error] = useFonts({
        ...MaterialCommunityIcons.font,
    });

    useEffect(() => {
        if (error) {
            throw error;
        }
    }, [error]);

    if (!loaded) {
        return <Loading />;
    }

    return (
        <Stack>
            <Stack.Screen
                name="(app)"
                options={{ headerShown: false }}
            />
        </Stack>
    );
};

export default RootLayout;
