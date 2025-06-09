require("dotenv").config();
const express = require("express");
const cors = require('cors');
const { MongoClient, ServerApiVersion, ObjectId } = require("mongodb");
const app = express();
const port = process.env.PORT || 3000;
app.use(cors())
app.use(express.json())





const uri = `mongodb+srv://${process.env.Db_NAME}:${process.env.Db_KEY}@cluster0.gjuhdnk.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0`;
 

// Create a MongoClient with a MongoClientOptions object to set the Stable API version
const client = new MongoClient(uri, {
  serverApi: {
    version: ServerApiVersion.v1,
    strict: true,
    deprecationErrors: true,
  },
});

async function run() {
  try {
    // Connect the client to the server	(optional starting in v4.7)
    await client.connect();

    const articleCollection = client.db("articleDb").collection("articles");
    const articleComments = client.db("articleDb").collection("comment");

    //  article post
    app.post("/article", async (req, res) => {
      const article = req.body;
      console.log(article);
      const result = await articleCollection.insertOne(article);
      res.send(result);
    });

    // get article

    app.get("/article", async (req, res) => {
      const getArticle = articleCollection.find().limit(6);
      const result = await getArticle.toArray();
      res.send(result);
    });

    // get article all and find with category

    app.get("/article-all", async (req, res) => {
      const category = req.query.category;
      const query = {};
      if (category) {
        query.category = category;
      }
      const course = articleCollection.find(query);
      const result = await course.toArray();
      res.send(result);
    });

    // get my article all and find with email

    app.get("/my-article", async (req, res) => {
      const email = req.query.email;
      const query = {};
      if (email) {
        query.email = email;
      }
      const course = articleCollection.find(query);
      const result = await course.toArray();
      res.send(result);
    });

    // get one my article by id
    app.get("/my-article/:id", async (req, res) => {
      const id = req.params.id;
      console.log(id);
      const query = { _id: new ObjectId(id) };
      const result = await articleCollection.findOne(query);
      console.log(res);
      res.send(result);
    });

    app.put("/my-article/:id", async (req, res) => {
      const id = req.params.id;
      const article = req.body;
      const query = { _id: new ObjectId(id) };
      const upDateDog = {
        $set: article,
      };
      const result = await articleCollection.updateOne(query, upDateDog);
      console.log(res);
      res.send(result);
    });

    // delete my article by id
    app.delete("/my-article/:id", async (req, res) => {
      const id = req.params.id;
      console.log(id);
      const query = { _id: new ObjectId(id) };
      const result = await articleCollection.deleteOne(query);

      console.log(res);
      res.send(result);
    });

    // like article =========

    app.patch("/like-article/:id", async (req, res) => {
      const id = req.params.id;
      const query = { _id: new ObjectId(id) };
      const email = req.body.email;
      const article = await articleCollection.findOne(query);
      const alreadyLike = article?.likes.includes(email);
      const upDateDog = alreadyLike
        ? { $pull: { likes: email } }
        : { $addToSet: { likes: email } };
      const result = await articleCollection.updateOne(query, upDateDog);
      res.send({ likes: !alreadyLike });
    });

    // post article comment ===========

    app.post("/article-comment", async (req, res) => {
      const comment = req.body;
      const result = await articleComments.insertOne(comment);
      res.send(result);
    });

    // get article comment ===========

    app.get("/article-comment/:id", async (req, res) => {
      const id = req.params.id;
      const query = { article_i: id };
      const comment = articleComments.find(query);
      const result = await comment.toArray()
      res.send(result);
    });




    // Send a ping to confirm a successful connection
    await client.db("admin").command({ ping: 1 });
    console.log(
      "Pinged your deployment. You successfully connected to MongoDB!"
    );
  } finally {
    // Ensures that the client will close when you finish/error
    // await client.close();
  }
}
run().catch(console.dir);










app.get("/", (req, res) => {
  res.send("Hello World!");
});

app.listen(port, () => {
  console.log(`Example app listening on port ${port}`);
});
