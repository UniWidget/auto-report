import fs from 'fs';

function transformData(input) {
    return input.map(item => {
        const { date, ...rest } = item;
        return {
            date,
            data: rest
        };
    });
}

const downloadData = [
    // Add your data here :)
];

fs.writeFileSync('data/transform.json', JSON.stringify(transformData(downloadData), null, 2));