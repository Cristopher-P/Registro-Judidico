const http = require('http');
http.get('http://localhost:3000/api/inmates', (res) => {
    let data = '';
    res.on('data', chunk => data += chunk);
    res.on('end', () => {
        try {
            const parsed = JSON.parse(data);
            console.log(parsed.slice(0, 2));
        } catch (e) {
            console.log("Error parse: " + e);
            console.log("Data: " + data);
        }
    });
});
