<template>
  <q-page class="brownie-page">
    <q-scroll-area class="full-height">
      <div class="q-pa-lg">
        <!-- Header -->
        <div class="brownie-header q-mb-lg">
          <h1 class="text-h3 text-weight-bold q-mb-md">Fudgy Chocolate Brownies</h1>
          <p class="text-subtitle1 text-grey-7">Rich, decadent, and absolutely delicious</p>
        </div>

        <!-- Info Cards -->
        <div class="row q-col-gutter-md q-mb-lg">
          <div class="col-12 col-sm-6 col-md-3">
            <q-card flat bordered>
              <q-card-section>
                <div class="text-h6 text-weight-bold">⏱️ Prep Time</div>
                <div class="text-body2 text-grey-7">15 minutes</div>
              </q-card-section>
            </q-card>
          </div>
          <div class="col-12 col-sm-6 col-md-3">
            <q-card flat bordered>
              <q-card-section>
                <div class="text-h6 text-weight-bold">🔥 Bake Time</div>
                <div class="text-body2 text-grey-7">25-30 minutes</div>
              </q-card-section>
            </q-card>
          </div>
          <div class="col-12 col-sm-6 col-md-3">
            <q-card flat bordered>
              <q-card-section>
                <div class="text-h6 text-weight-bold">🍰 Yield</div>
                <div class="text-body2 text-grey-7">12 brownies</div>
              </q-card-section>
            </q-card>
          </div>
          <div class="col-12 col-sm-6 col-md-3">
            <q-card flat bordered>
              <q-card-section>
                <div class="text-h6 text-weight-bold">⭐ Difficulty</div>
                <div class="text-body2 text-grey-7">Easy</div>
              </q-card-section>
            </q-card>
          </div>
        </div>

        <!-- Ingredients Section -->
        <div class="q-mb-lg">
          <h2 class="text-h5 text-weight-bold q-mb-md">Ingredients</h2>
          <q-card flat bordered>
            <q-card-section>
              <q-list separator>
                <q-item v-for="(ingredient, index) in ingredients" :key="index">
                  <q-item-section avatar>
                    <q-checkbox
                      :model-value="checkedIngredients[index]"
                      @update:model-value="toggleIngredient(index)"
                      color="primary"
                    />
                  </q-item-section>
                  <q-item-section>
                    <q-item-label>{{ ingredient }}</q-item-label>
                  </q-item-section>
                </q-item>
              </q-list>
            </q-card-section>
          </q-card>
        </div>

        <!-- Instructions Section -->
        <div class="q-mb-lg">
          <h2 class="text-h5 text-weight-bold q-mb-md">Instructions</h2>
          <q-card flat bordered>
            <q-card-section>
              <q-timeline
                color="primary"
                layout="dense"
              >
                <q-timeline-entry
                  v-for="(instruction, index) in instructions"
                  :key="index"
                  :title="`Step ${index + 1}`"
                  :subtitle="instruction.time"
                  icon="fas fa-check"
                >
                  <div>{{ instruction.text }}</div>
                </q-timeline-entry>
              </q-timeline>
            </q-card-section>
          </q-card>
        </div>

        <!-- Tips Section -->
        <div class="q-mb-lg">
          <h2 class="text-h5 text-weight-bold q-mb-md">Pro Tips</h2>
          <q-card flat bordered class="bg-amber-1">
            <q-card-section>
              <ul class="tips-list">
                <li v-for="(tip, index) in tips" :key="index">{{ tip }}</li>
              </ul>
            </q-card-section>
          </q-card>
        </div>

        <!-- Action Buttons -->
        <div class="row q-col-gutter-md q-mb-lg">
          <div class="col-12 col-sm-6">
            <q-btn
              @click="printRecipe"
              color="primary"
              label="Print Recipe"
              icon="print"
              unelevated
              class="full-width"
            />
          </div>
          <div class="col-12 col-sm-6">
            <q-btn
              @click="shareRecipe"
              color="secondary"
              label="Share"
              icon="share"
              unelevated
              class="full-width"
            />
          </div>
        </div>
      </div>
    </q-scroll-area>
  </q-page>
</template>

<script>
export default {
  name: 'PageBrownie',
  data() {
    return {
      checkedIngredients: {},
      ingredients: [
        '1/2 cup (115g) unsalted butter',
        '4 oz (115g) dark chocolate, chopped',
        '1 cup (200g) granulated sugar',
        '2 large eggs',
        '1 teaspoon vanilla extract',
        '3/4 cup (90g) all-purpose flour',
        '1/4 cup (25g) unsweetened cocoa powder',
        '1/4 teaspoon salt',
        '1/2 teaspoon baking powder',
        '1/2 cup (85g) chocolate chips (optional)'
      ],
      instructions: [
        {
          text: 'Preheat oven to 350°F (175°C). Grease and line an 8x8 inch baking pan with parchment paper.',
          time: '5 min'
        },
        {
          text: 'Melt butter and chopped chocolate together in a heatproof bowl over simmering water, stirring occasionally until smooth.',
          time: '3 min'
        },
        {
          text: 'Remove from heat and stir in sugar until well combined. Let cool slightly.',
          time: '2 min'
        },
        {
          text: 'Beat in eggs one at a time, then add vanilla extract.',
          time: '2 min'
        },
        {
          text: 'In a separate bowl, whisk together flour, cocoa powder, salt, and baking powder.',
          time: '2 min'
        },
        {
          text: 'Fold dry ingredients into wet ingredients until just combined. Stir in chocolate chips if using.',
          time: '2 min'
        },
        {
          text: 'Pour batter into prepared pan and smooth the top.',
          time: '1 min'
        },
        {
          text: 'Bake for 25-30 minutes until a toothpick inserted in the center comes out with a few moist crumbs.',
          time: '28 min'
        },
        {
          text: 'Cool in pan for 15 minutes, then turn out onto a wire rack to cool completely.',
          time: '15 min'
        },
        {
          text: 'Cut into 12 squares and serve. Store in an airtight container for up to 5 days.',
          time: '5 min'
        }
      ],
      tips: [
        'Do not overbake! Brownies should be fudgy in the center. A toothpick with a few moist crumbs is perfect.',
        'Use high-quality chocolate for the best flavor and texture.',
        'Room temperature eggs mix better and create a smoother batter.',
        'For extra fudgy brownies, slightly underbake them by 1-2 minutes.',
        'Let brownies cool completely before cutting for clean edges.',
        'Brownies taste even better the next day as flavors develop!'
      ]
    }
  },
  methods: {
    toggleIngredient(index) {
      this.$set(this.checkedIngredients, index, !this.checkedIngredients[index])
    },
    printRecipe() {
      window.print()
    },
    shareRecipe() {
      const text = 'Check out this amazing Fudgy Chocolate Brownie recipe!'
      if (navigator.share) {
        navigator.share({
          title: 'Fudgy Chocolate Brownies',
          text: text,
          url: window.location.href
        }).catch(err => console.log('Error sharing:', err))
      } else {
        this.$q.notify({
          type: 'info',
          message: 'Share functionality not available on this device',
          position: 'top'
        })
      }
    }
  }
}
</script>

<style lang="sass" scoped>
.brownie-page
  background-color: #fafafa

.brownie-header
  text-align: center
  padding: 20px 0

.tips-list
  margin: 0
  padding-left: 20px
  li
    margin-bottom: 12px
    line-height: 1.6
</style>
