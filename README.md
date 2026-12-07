# COMP3074 Assignment 2

React Native pay calculator by Kamran Omar. The app has a calculator and an About screen accessible from the navigation drawer.

## Run on Android

1. Start a virtual device in Android Studio's Device Manager.
2. Install the dependencies with `npm ci`.
3. Run `npm run android` and let Expo open the project in Expo Go.

Enter the tax rate as a percentage. Overtime starts after 40 hours and is paid at 1.5 times the hourly rate. The assignment calculates tax on regular pay.

| Hours | Hourly rate | Tax rate | Pay | Overtime pay | Total pay | Tax |
| ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 40 | $25.00 | 15% | $1,000.00 | $0.00 | $1,000.00 | $150.00 |
| 45 | $25.00 | 15% | $1,000.00 | $187.50 | $1,187.50 | $150.00 |
