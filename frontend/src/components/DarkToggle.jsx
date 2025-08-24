import React from 'react';
import { Switch } from '@headlessui/react';

export default function DarkToggle() {
    const isDark = document.documentElement.classList.contains('dark');
    const [enabled, setEnabled] = React.useState(isDark);

    React.useEffect(() => {
        if (enabled) {
            document.documentElement.classList.add('dark');
            localStorage.setItem('theme', 'dark');
        } else {
            document.documentElement.classList.remove('dark');
            localStorage.setItem('theme', 'light');
        }
    }, [enabled]);

    return (
        <div className="flex items-center gap-3">
            <span className="text-sm text-gray-600 dark:text-gray-300">Dark</span>
            <Switch
                checked={enabled}
                onChange={setEnabled}
                className={`${enabled ? 'bg-blue-600' : 'bg-gray-300'} relative inline-flex h-6 w-11 items-center rounded-full transition-colors`}
            >
                <span className="sr-only">Toggle dark mode</span>
                <span
                    className={`${enabled ? 'translate-x-6' : 'translate-x-1'} inline-block h-4 w-4 transform rounded-full bg-white transition-transform`}
                />
            </Switch>
        </div>
    );
}
