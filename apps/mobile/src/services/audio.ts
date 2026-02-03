import { Audio } from 'expo-av';
import * as Speech from 'expo-speech';

// Audio service for managing app sounds
class AudioService {
    private splashSound: Audio.Sound | null = null;
    private backgroundMusic: Audio.Sound | null = null;
    private isBackgroundPlaying = false;

    // Initialize audio settings
    async init() {
        try {
            await Audio.setAudioModeAsync({
                playsInSilentModeIOS: true,
                staysActiveInBackground: false,
                shouldDuckAndroid: true,
            });
        } catch (e) {
            console.warn('Audio init failed:', e);
        }
    }

    // Play splash sound on app start
    async playSplashSound() {
        try {
            // Use a pleasant notification/chime sound from a CDN
            const { sound } = await Audio.Sound.createAsync(
                { uri: 'https://assets.mixkit.co/active_storage/sfx/2568/2568-preview.mp3' },
                { volume: 0.5 }
            );
            this.splashSound = sound;
            await sound.playAsync();

            // Cleanup after playing
            sound.setOnPlaybackStatusUpdate((status) => {
                if (status.isLoaded && status.didJustFinish) {
                    sound.unloadAsync();
                    this.splashSound = null;
                }
            });
        } catch (e) {
            console.warn('Splash sound failed:', e);
        }
    }

    // Start background music for demo mode
    async startBackgroundMusic() {
        if (this.isBackgroundPlaying) return;

        try {
            // Use ambient/chill background music
            const { sound } = await Audio.Sound.createAsync(
                { uri: 'https://assets.mixkit.co/active_storage/sfx/123/123-preview.mp3' },
                { volume: 0.15, isLooping: true }
            );
            this.backgroundMusic = sound;
            await sound.playAsync();
            this.isBackgroundPlaying = true;
        } catch (e) {
            console.warn('Background music failed:', e);
        }
    }

    // Stop background music
    async stopBackgroundMusic() {
        if (this.backgroundMusic) {
            try {
                await this.backgroundMusic.stopAsync();
                await this.backgroundMusic.unloadAsync();
            } catch (e) {
                console.warn('Stop music failed:', e);
            }
            this.backgroundMusic = null;
            this.isBackgroundPlaying = false;
        }
    }

    // Text-to-speech for voice overs
    async speak(text: string) {
        try {
            // Stop any ongoing speech
            Speech.stop();

            // Use improved voice settings for a more engaging narrator
            // Higher pitch sounds more energetic, UK English often sounds clearer
            Speech.speak(text, {
                language: 'en-GB', // British accent often sounds more polished
                pitch: 1.1,        // Slightly higher for more energy
                rate: 0.85,        // Clear but not too slow
            });
        } catch (e) {
            console.warn('Speech failed:', e);
        }
    }

    // Stop speech
    stopSpeaking() {
        try {
            Speech.stop();
        } catch (e) {
            console.warn('Stop speech failed:', e);
        }
    }

    // Cleanup all audio
    async cleanup() {
        this.stopSpeaking();
        await this.stopBackgroundMusic();
        if (this.splashSound) {
            await this.splashSound.unloadAsync();
            this.splashSound = null;
        }
    }
}

// Export singleton instance
export const audioService = new AudioService();
