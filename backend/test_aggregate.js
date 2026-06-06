const mongoose = require('mongoose');

async function test() {
  await mongoose.connect('mongodb://127.0.0.1:27017/test_db_aggregate_round');
  const Doctor = mongoose.model('DoctorTest', new mongoose.Schema({ name: String }));
  await Doctor.deleteMany({});
  await Doctor.create({ name: 'Test' });

  try {
    const res = await Doctor.aggregate([
      {
        $addFields: {
          reviews: [] // empty array
        }
      },
      {
        $addFields: {
          avgRating: {
            $cond: {
              if: { $gt: [{ $size: '$reviews' }, 0] },
              then: { $round: [{ $avg: '$reviews.rating' }, 1] },
              else: 0
            }
          }
        }
      }
    ]);
    console.log("SUCCESS:", res);
  } catch (e) {
    console.error("ERROR:", e.message);
  }
  mongoose.disconnect();
}

test();
