const dotenv = require("dotenv");

dotenv.config();

module.exports = ({ config }) => ({
  ...config,
  expo: {
    ...config.expo,
    extra: {
      ...(config.expo?.extra || {}),
      EXPO_PUBLIC_TRELLO_API_KEY: process.env.EXPO_PUBLIC_TRELLO_API_KEY,
      EXPO_PUBLIC_TRELLO_TOKEN: process.env.EXPO_PUBLIC_TRELLO_TOKEN,
      EXPO_PUBLIC_TRELLO_DEFAULT_LIST_ID: process.env.EXPO_PUBLIC_TRELLO_DEFAULT_LIST_ID,
      EXPO_PUBLIC_TRELLO_DEFAULT_MEMBER_ID: process.env.EXPO_PUBLIC_TRELLO_DEFAULT_MEMBER_ID,
    },
  },
});
