# Node.js Monolith Application

This is a simple Node.js monolith application that serves as a demonstration of a full-stack web application using Express.js for the backend and vanilla JavaScript for the frontend.

## Project Structure

```
nodejs-monolith-app
├── src
│   ├── server.js            # Entry point of the application
│   ├── controllers          # Contains controller files
│   │   └── index.js        # Main controller for handling requests
│   ├── routes               # Contains route definitions
│   │   └── index.js        # Main routing file
│   ├── views                # Contains HTML views
│   │   └── index.html      # Main HTML page
│   └── public               # Contains static assets
│       ├── css
│       │   └── styles.css   # CSS styles for the application
│       ├── js
│       │   └── app.js       # Frontend JavaScript code
│       └── images           # Directory for image assets
├── package.json             # NPM configuration file
├── .env                     # Environment variables
└── README.md                # Project documentation
```

## Installation

1. Clone the repository:
   ```
   git clone <repository-url>
   ```
2. Navigate to the project directory:
   ```
   cd nodejs-monolith-app
   ```
3. Install the dependencies:
   ```
   npm install
   ```

## Usage

1. Create a `.env` file in the root directory and add your environment variables.
2. Start the server:
   ```
   npm start
   ```
3. Open your browser and navigate to `http://localhost:3000` to view the application.

## Contributing

Feel free to submit issues or pull requests for any improvements or features you would like to see in this project.

## License

This project is licensed under the MIT License.